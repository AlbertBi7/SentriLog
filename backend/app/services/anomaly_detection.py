from collections.abc import Sequence
from typing import Protocol


class Detector(Protocol):
    def fit(self, features: Sequence[Sequence[float]]) -> object: ...

    def predict(self, features: Sequence[Sequence[float]]) -> Sequence[float]: ...


def create_detector() -> Detector:
    try:
        from isotree import IsolationForest
    except ImportError:
        from sklearn.ensemble import IsolationForest

        return IsolationForest(
            n_estimators=100,
            contamination="auto",
            random_state=42,
        )

    return IsolationForest(
        ntrees=100,
        ndim=2,
        random_seed=42,
    )
