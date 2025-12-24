# backend/analytics.py
import pandas as pd
import numpy as np
from statsmodels.tsa.stattools import adfuller
import statsmodels.api as sm
from typing import Dict, Any, List, Optional

# --- Utilities --------------------------------------------------------------

def ensure_datetime_index(df: pd.DataFrame, ts_col: str = "timestamp") -> pd.DataFrame:
    """
    Ensure df has a datetime index named 'timestamp' (timezone-naive).
    If df already has a datetime index, it's returned (sorted).
    If df has a column named ts_col, convert it to datetime and set as index.
    """
    if df is None:
        return pd.DataFrame()
    if df.empty:
        return df
    # if index is datetime-like, use it
    if isinstance(df.index, pd.DatetimeIndex):
        out = df.sort_index()
        out.index.name = "timestamp"
        return out
    # else, try to convert timestamp column
    if ts_col in df.columns:
        try:
            # support both ms ints and pandas-friendly formats
            # if integers (ms), use unit='ms'
            if np.issubdtype(df[ts_col].dtype, np.integer):
                df = df.copy()
                df[ts_col] = pd.to_datetime(df[ts_col], unit="ms")
            else:
                df = df.copy()
                df[ts_col] = pd.to_datetime(df[ts_col], errors="coerce")
            df = df.dropna(subset=[ts_col])
            df = df.set_index(ts_col).sort_index()
            df.index.name = "timestamp"
            # ensure tz-naive
            if df.index.tz is not None:
                df.index = df.index.tz_convert(None)
            return df
        except Exception:
            return df
    # fallback: return unchanged
    return df

# --- Resampling -------------------------------------------------------------

def compute_resampled(df: pd.DataFrame, timeframe: str = "1s") -> pd.DataFrame:
    """
    Resample tick data into OHLC + volume on `timeframe` using pandas resample.
    Expects df with columns ['timestamp','price','qty'] OR index as datetime.
    Returns DataFrame with datetime index and columns: open, high, low, close, volume.

    Note: we keep rows where 'close' is present; we avoid overly aggressive dropna
    which can remove useful candles when other columns are missing.
    """
    if df is None or df.empty:
        return pd.DataFrame()

    df2 = ensure_datetime_index(df, ts_col="timestamp")
    if df2.empty:
        return pd.DataFrame()

    # Ensure price and qty exist
    if 'price' not in df2.columns:
        raise ValueError("DataFrame must contain 'price' column for resampling")
    if 'qty' not in df2.columns:
        df2['qty'] = 0.0

    rule = timeframe  # pandas accepts '1s', '1min', '5min' etc.
    try:
        ohlc = df2['price'].resample(rule).ohlc()
        vol = df2['qty'].resample(rule).sum().rename("volume")
        res = pd.concat([ohlc, vol], axis=1)
        # keep rows where 'close' is not null (candles with no trades will have NaN close)
        res = res[res['close'].notna()].copy()
        return res
    except Exception as e:
        # defensive: return empty DataFrame on error
        print("compute_resampled error:", e)
        return pd.DataFrame()

# --- Pair alignment --------------------------------------------------------

def align_and_resample_pair(df_x: pd.DataFrame, df_y: pd.DataFrame, timeframe: str = "1s") -> pd.DataFrame:
    """
    Resample both dataframes to the given timeframe and inner-join on timestamp index.
    Returns DataFrame with columns px_x, px_y and datetime index.
    """
    rx = compute_resampled(df_x, timeframe)
    ry = compute_resampled(df_y, timeframe)
    if rx.empty or ry.empty:
        return pd.DataFrame()
    rx = rx[['close']].rename(columns={'close':'px_x'})
    ry = ry[['close']].rename(columns={'close':'px_y'})
    joined = rx.join(ry, how='inner')
    joined = joined.dropna(subset=['px_x', 'px_y'])
    return joined

# --- Series conversion -----------------------------------------------------

def series_to_timestamped_list(series: pd.Series) -> List[Dict[str, Any]]:
    """
    Convert pd.Series with datetime index to list of dicts {timestamp: ms, value: float}
    Returns empty list if series is None or empty.
    """
    out: List[Dict[str, Any]] = []
    if series is None:
        return out
    s = series.dropna()
    if s.empty:
        return out
    # ensure chronological order
    s = s.sort_index()
    for ts, val in s.items():  # items() works across pandas versions
        try:
            # pd.Timestamp value -> nanoseconds; convert to ms
            ms = int(pd.Timestamp(ts).value // 10**6)
            out.append({"timestamp": ms, "value": None if pd.isna(val) else float(val)})
        except Exception:
            # skip malformed index entries
            continue
    return out

# --- Core analytics --------------------------------------------------------

def compute_pair_analytics(df_x: pd.DataFrame, df_y: pd.DataFrame, timeframe: str = "1s", window: int = 300, debug: bool = False) -> Dict[str, Any]:
    """
    Compute pair analytics for two symbol dataframes:
      - OLS hedge (intercept + beta)
      - spread = y - (intercept + beta * x)
      - z-score = (spread - rolling_mean)/rolling_std
      - ADF test on spread (guarded)
      - rolling correlation between px_x and px_y

    Returns a dictionary with scalar values (plain Python types) and timestamped lists.
    """
    out: Dict[str, Any] = {
        "hedge_intercept": None,
        "hedge_beta": None,
        "adf_stat": None,
        "adf_p": None,
        "latest_spread": None,
        "latest_z": None,
        "spread_series": [],
        "z_series": [],
        "rolling_corr_series": [],
        "num_points": 0
    }

    try:
        if df_x is None or df_y is None:
            return out
        if df_x.empty or df_y.empty:
            if debug:
                print("compute_pair_analytics: input df_x or df_y empty")
            return out

        joined = align_and_resample_pair(df_x, df_y, timeframe=timeframe)
        if joined.empty:
            if debug:
                print("compute_pair_analytics: joined resampled pair is empty")
            return out

        X = joined['px_x'].astype(float)
        Y = joined['px_y'].astype(float)

        # OLS Y ~ a + b*X (with intercept)
        X_design = sm.add_constant(X)
        intercept = 0.0
        beta = 0.0
        try:
            model = sm.OLS(Y, X_design).fit()
            # positional access for safety
            params = model.params
            intercept = float(params.iloc[0]) if len(params) > 0 else 0.0
            beta = float(params.iloc[1]) if len(params) > 1 else 0.0
        except Exception as e:
            if debug:
                print("OLS regression failed:", e)
            intercept, beta = 0.0, 0.0

        spread = (Y - (intercept + beta * X)).rename("spread")

        # Rolling mean/std for zscore. Use min_periods to avoid many NaNs.
        min_periods = max(3, int(max(3, window // 10)))
        roll_mean = spread.rolling(window=window, min_periods=min_periods).mean()
        roll_std = spread.rolling(window=window, min_periods=min_periods).std().replace(0, np.nan)
        zscore = (spread - roll_mean) / roll_std

        # ADF test on spread (requires non-NaN and minimum length)
        adf_stat = None
        adf_p = None
        try:
            sp = spread.dropna()
            if len(sp) > max(10, int(window / 2)):
                res = adfuller(sp.values, maxlag=1, autolag=None)
                adf_stat = float(res[0])
                adf_p = float(res[1])
            else:
                if debug:
                    print("ADF skipped - insufficient points:", len(sp))
        except Exception as e:
            if debug:
                print("ADF error:", e)
            adf_stat, adf_p = None, None

        # rolling correlation between px_x and px_y
        rolling_corr = X.rolling(window=window, min_periods=min_periods).corr(Y)

        # pack timestamped series (millisecond timestamps)
        spread_series = series_to_timestamped_list(spread)
        z_series = series_to_timestamped_list(zscore)
        corr_series = series_to_timestamped_list(rolling_corr)

        # scalar latest values
        latest_spread = None
        latest_z = None
        try:
            if not spread.empty:
                latest_spread = float(spread.dropna().iloc[-1]) if not spread.dropna().empty else None
            if not zscore.empty:
                latest_z = float(zscore.dropna().iloc[-1]) if not zscore.dropna().empty else None
        except Exception:
            latest_spread, latest_z = None, None

        out.update({
            "hedge_intercept": float(intercept),
            "hedge_beta": float(beta),
            "adf_stat": None if adf_stat is None else float(adf_stat),
            "adf_p": None if adf_p is None else float(adf_p),
            "latest_spread": latest_spread,
            "latest_z": latest_z,
            "spread_series": spread_series,
            "z_series": z_series,
            "rolling_corr_series": corr_series,
            "num_points": int(len(joined))
        })

        if debug:
            print("compute_pair_analytics: num_points=", out["num_points"], "beta=", beta, "intercept=", intercept,
                  "latest_z=", latest_z)
        return out

    except Exception as e:
        # unexpected error - return structured empty result and log
        print("compute_pair_analytics unexpected error:", e)
        return out
