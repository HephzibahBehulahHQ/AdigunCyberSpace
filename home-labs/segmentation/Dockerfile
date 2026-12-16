FROM public.ecr.aws/docker/library/python:3.12-slim@sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016
WORKDIR /lab
COPY --chmod=0444 server.py /lab/server.py
USER 65532:65532
EXPOSE 8080
CMD ["python", "-B", "/lab/server.py"]
