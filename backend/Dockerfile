# ---- Backend Dockerfile: FastAPI + Scikit-learn ML service ----
FROM python:3.11-slim

WORKDIR /app

# System deps needed for scikit-learn / matplotlib rendering
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Generate dataset (if absent) and train the model at image build time so the
# container is immediately ready to serve predictions.
RUN python data/generate_dataset.py && python app/ml/train.py

RUN mkdir -p logs

EXPOSE 8000

ENV PYTHONUNBUFFERED=1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
