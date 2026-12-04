"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AlertOnDownApi = void 0;
class AlertOnDownApi {
    name = "alertOnDownApi";
    displayName = "AlertOnDown API";
    documentationUrl = "https://alertondown.com/docs/api";
    properties = [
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
    authenticate = {
        type: "generic",
        properties: {
            headers: {
                Authorization: "=Bearer {{$credentials.apiKey}}",
            },
        },
    };
    test = {
        request: {
            baseURL: "={{$credentials.baseUrl || 'https://alertondown.com'}}",
            url: "/api/v1/monitors",
            method: "GET",
        },
    };
}
exports.AlertOnDownApi = AlertOnDownApi;
