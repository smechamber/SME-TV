FROM node:22-bookworm-slim
WORKDIR /app

COPY package.json package-lock.json ./
COPY apps/web/package.json ./apps/web/package.json
COPY apps/admin/package.json ./apps/admin/package.json
COPY apps/api/package.json ./apps/api/package.json
COPY apps/mobile/package.json ./apps/mobile/package.json
COPY packages ./packages

RUN npm ci

COPY . .

RUN npx prisma generate --schema=packages/db/prisma/schema.prisma
RUN npm run build --workspace=@sme-tv/api

ENV NODE_ENV=production
ENV API_PORT=4000
EXPOSE 4000

CMD ["npm", "run", "start", "--workspace=@sme-tv/api"]
