import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "crypto";

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
}

export function getB2Client() {
  return new S3Client({
    region: required("B2_REGION"),
    endpoint: `https://${required("B2_ENDPOINT")}`,
    forcePathStyle: true,
    credentials: {
      accessKeyId: required("B2_APPLICATION_KEY_ID"),
      secretAccessKey: required("B2_APPLICATION_KEY"),
    },
  });
}

export function createStorageKey(kind: "audio" | "cover", fileName: string) {
  const extension = fileName.split(".").pop()?.toLowerCase() || "bin";
  return `${kind}/${randomUUID()}.${extension}`;
}

export async function createPresignedUploadUrl(
  key: string,
  contentType: string,
  _size: number,
) {
  const command = new PutObjectCommand({
    Bucket: required("B2_BUCKET_NAME"),
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(getB2Client(), command, { expiresIn: 900 });
}

export async function createPresignedDownloadUrl(key: string) {
  const command = new GetObjectCommand({
    Bucket: required("B2_BUCKET_NAME"),
    Key: key,
  });
  return getSignedUrl(getB2Client(), command, { expiresIn: 900 });
}

export async function deleteB2Object(key: string) {
  await getB2Client().send(
    new DeleteObjectCommand({
      Bucket: required("B2_BUCKET_NAME"),
      Key: key,
    }),
  );
}
