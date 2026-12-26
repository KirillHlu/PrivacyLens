FROM python:3.12-slim
WORKDIR /app
COPY server.py .
COPY web/ ./web/
ENV PL_CONTAINER=1 PYTHONDONTWRITEBYTECODE=1
USER 65534:65534
EXPOSE 8765
CMD ["python","server.py","--serve"]
