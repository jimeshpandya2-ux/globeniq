FROM python:3.11-slim
WORKDIR /app
COPY worker/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt
COPY worker/collect_news.py ./collect_news.py
CMD ["python","collect_news.py"]
