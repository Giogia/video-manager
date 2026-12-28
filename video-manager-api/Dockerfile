# syntax=docker/dockerfile:1.4

FROM node:22-slim AS development

WORKDIR /usr/src/app

COPY package.json yarn.lock .yarnrc.yml ./
COPY .yarn ./.yarn

RUN yarn install --immutable

COPY . .

EXPOSE 4000

CMD ["yarn", "start"]

FROM development AS dev-envs
RUN <<EOF
apt-get update
apt-get install -y --no-install-recommends git
EOF

RUN <<EOF
useradd -s /bin/bash -m vscode
groupadd docker
usermod -aG docker vscode
EOF
COPY --from=gloursdocker/docker / /
CMD ["yarn", "start"]

FROM node:22-slim AS builder

WORKDIR /usr/src/app

COPY package.json yarn.lock .yarnrc.yml tsconfig.json tsconfig.build.json ./
COPY .yarn ./.yarn
COPY scripts ./scripts

RUN yarn install --immutable

COPY src ./src
COPY schema ./schema
COPY resolvers ./resolvers
COPY utils ./utils
COPY assets ./assets

RUN yarn build

FROM node:22-slim AS production

ENV NODE_ENV=production

WORKDIR /usr/src/app

COPY package.json ./
COPY --from=builder /usr/src/app/node_modules ./node_modules
COPY --from=builder /usr/src/app/dist ./dist
COPY --from=builder /usr/src/app/assets ./assets

EXPOSE 4000

CMD ["node", "dist/src/index.js"]