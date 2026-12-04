import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from "n8n-workflow";

export class AlertOnDownApi implements ICredentialType {
  name = "alertOnDownApi";
  displayName = "AlertOnDown API";
  documentationUrl = "https://alertondown.com/docs/api";
  properties: INodeProperties[] = [
    {
      displayName: "API Key",
      name: "apiKey",
      type: "string",
      typeOptions: { password: true },
      default: "",
      required: true,
      description: "Generate a free workspace API key at https://alertondown.com/integrations",
    },
    {
      displayName: "Base URL",
      name: "baseUrl",
      type: "string",
      default: "https://alertondown.com",
      description: "AlertOnDown API base URL (default: https://alertondown.com)",
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: "generic",
    properties: {
      headers: {
        Authorization: "=Bearer {{$credentials.apiKey}}",
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: "={{$credentials.baseUrl || 'https://alertondown.com'}}",
      url: "/api/v1/monitors",
      method: "GET",
    },
  };
}
