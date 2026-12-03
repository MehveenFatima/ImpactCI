# ImpactCI ML Service (Risk Ranker)

Python · FastAPI · scikit-learn · pandas

Predicts a failure-risk score for every selected test so the riskiest tests run first.

- **Features**: graph distance from the changed class, past failure rate, change size, test age.
- **Training data**: (code change, test) pairs from test history and PIT mutation testing on open-source Java projects.
- **Endpoint**: `POST /rank` takes the selected tests plus change details and returns tests with risk scores.
