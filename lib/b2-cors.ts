function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not configured.`);
  return value;
}

type Authorization = {
  accountId: string;
  authorizationToken: string;
  apiInfo: {
    storageApi: {
      apiUrl: string;
    };
  };
};

async function authorize(): Promise<Authorization> {
  const credentials = Buffer.from(
    `${required("B2_APPLICATION_KEY_ID")}:${required("B2_APPLICATION_KEY")}`,
  ).toString("base64");
  const response = await fetch("https://api.backblazeb2.com/b2api/v3/b2_authorize_account", {
    headers: { Authorization: `Basic ${credentials}` },
  });
  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(
      result?.message || `Backblaze authorization failed (${response.status}).`,
    );
  }
  return (await response.json()) as Authorization;
}

export async function configureB2Cors(origins: string[]) {
  const { accountId, apiInfo, authorizationToken } = await authorize();
  const apiUrl = apiInfo.storageApi.apiUrl;
  const response = await fetch(`${apiUrl}/b2api/v3/b2_update_bucket`, {
    method: "POST",
    headers: {
      Authorization: authorizationToken,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      accountId,
      bucketId: required("B2_BUCKET_ID"),
      corsRules: [
        {
          corsRuleName: "MMusicWebApp",
          allowedOrigins: [...new Set(origins)],
          allowedOperations: [
            "s3_get",
            "s3_put",
            "s3_head",
          ],
          allowedHeaders: ["*"],
          exposeHeaders: [
            "ETag",
            "Content-Length",
            "Content-Range",
            "Accept-Ranges",
          ],
          maxAgeSeconds: 3600,
        },
      ],
    }),
  });
  if (!response.ok) {
    const result = (await response.json().catch(() => null)) as
      | { message?: string; code?: string }
      | null;
    throw new Error(
      result?.message || `Backblaze CORS update failed (${response.status}).`,
    );
  }
  return { configured: true, origins: [...new Set(origins)] };
}
