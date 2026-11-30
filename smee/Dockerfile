# Webhook relay for a Jenkins that only listens on localhost.
# The client connects OUT to smee.io, receives each GitHub event and POSTs it to Jenkins.
# Same pinned Node image as the pipeline, smee-client pinned to an exact version.
FROM node:22.23.5-alpine3.24

RUN npm install --global smee-client@5.0.0 \
 && npm cache clean --force

# No root needed: it only makes outbound connections.
USER node
ENTRYPOINT ["smee"]
