# Development host matched to the extension SDK, with OpenSpec at its supported floor.
# The official OpenChamber image builds from source and has no OpenSpec, so it is only a reference.
FROM node:24-bookworm-slim

RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates git \
  && rm -rf /var/lib/apt/lists/*

# Match the host user so both sides can write the bind-mounted workspace.
ARG USER_ID=1000
ARG GROUP_ID=1000
RUN groupmod -o -g "${GROUP_ID}" node && usermod -o -u "${USER_ID}" -g "${GROUP_ID}" node \
  && chown -R node:node /home/node

USER node
WORKDIR /home/node

# A prefix the container user owns, so Update OpenSpec can run without elevated permissions. Keep it
# out of the data volumes: rebuilding the image resets OpenSpec to the floor.
ENV NPM_CONFIG_PREFIX=/home/node/.npm-global
ENV PATH=/home/node/.npm-global/bin:${PATH}
RUN mkdir -p .npm-global .config .local/share .local/state \
  && npm install -g @openchamber/web@2.7.3 @opencode/cli@2.3.0 @fission-ai/openspec@2.0.0 \
  && npm cache clean --force

EXPOSE 3000
CMD ["openchamber", "serve", "--foreground", "--host", "0.0.0.0", "--port", "3000"]
