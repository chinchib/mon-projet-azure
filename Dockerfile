# Image officielle Microsoft : Node.js + Azure Functions
FROM mcr.microsoft.com/azure-functions/node:4-node22
WORKDIR /home/site/wwwroot
ENV AzureWebJobsScriptRoot=/home/site/wwwroot
ENV ASPNETCORE_URLS=http://+:7071
ENV FUNCTIONS_WORKER_RUNTIME=node
# Dépendances d'abord (reconstruction plus rapide)
COPY api/package*.json ./
RUN npm install --omit=dev
# Puis le code
COPY api/ ./
COPY frontend/ ./frontend/
EXPOSE 7071
CMD ["/opt/startup/start_nonappservice.sh"]
