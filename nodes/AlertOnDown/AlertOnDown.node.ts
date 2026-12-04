import type {
  IDataObject,
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
} from "n8n-workflow";

export class AlertOnDown implements INodeType {
  description: INodeTypeDescription = {
    displayName: "AlertOnDown",
    name: "alertOnDown",
    icon: "file:alertondown.svg",
    group: ["transform"],
    version: 1,
    subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
    description:
      "Manage AlertOnDown.com uptime monitors, triage incidents, record deploy markers, ping cron heartbeats, and run 5-stage HTTP/SSL/DNS/RBL checks.",
    defaults: {
      name: "AlertOnDown",
    },
    inputs: ["main"],
    outputs: ["main"],
    credentials: [
      {
        name: "alertOnDownApi",
        required: false,
      },
    ],
    properties: [
      {
        displayName: "Resource",
        name: "resource",
        type: "options",
        noDataExpression: true,
        options: [
          { name: "Monitor", value: "monitor" },
          { name: "Incident", value: "incident" },
          { name: "Deploy Marker", value: "deploy" },
          { name: "Edge Diagnostic (Free)", value: "diagnostic" },
          { name: "Heartbeat / Cron", value: "heartbeat" },
        ],
        default: "monitor",
      },
      // Monitor operations
      {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        displayOptions: { show: { resource: ["monitor"] } },
        options: [
          { name: "Get Many", value: "getAll", description: "List all workspace monitors" },
          { name: "Create", value: "create", description: "Create a new uptime monitor" },
          { name: "Pause", value: "pause", description: "Pause a monitor during maintenance" },
          { name: "Resume", value: "resume", description: "Resume a paused monitor" },
          { name: "Trigger Probe", value: "probe", description: "Run an immediate edge probe" },
          { name: "Delete", value: "delete", description: "Delete a monitor" },
        ],
        default: "getAll",
      },
      // Incident operations
      {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        displayOptions: { show: { resource: ["incident"] } },
        options: [
          { name: "Get Many", value: "getAll", description: "List workspace incidents" },
          { name: "Acknowledge", value: "acknowledge", description: "Acknowledge an active incident" },
          { name: "Resolve", value: "resolve", description: "Mark an incident resolved" },
        ],
        default: "getAll",
      },
      // Deploy operations
      {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        displayOptions: { show: { resource: ["deploy"] } },
        options: [
          { name: "Record Deploy", value: "record", description: "Annotate uptime charts with a release deploy marker" },
        ],
        default: "record",
      },
      // Diagnostic operations
      {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        displayOptions: { show: { resource: ["diagnostic"] } },
        options: [
          { name: "HTTP 5-Stage Waterfall", value: "http", description: "Run a free 5-stage HTTP waterfall check" },
          { name: "SSL / TLS Check", value: "ssl", description: "Inspect SSL certificate & expiry countdown" },
          { name: "DNS / SPF / DMARC", value: "dns", description: "Resolve DNS records + email security" },
          { name: "10-RBL Blacklist Scan", value: "blacklist", description: "Scan 10 live DNSBL spam lists" },
        ],
        default: "http",
      },
      // Heartbeat operations
      {
        displayName: "Operation",
        name: "operation",
        type: "options",
        noDataExpression: true,
        displayOptions: { show: { resource: ["heartbeat"] } },
        options: [
          { name: "Ping Success", value: "ok", description: "Send a healthy cron heartbeat ping" },
          { name: "Ping Start", value: "start", description: "Signal that a scheduled job has started" },
          { name: "Ping Failure", value: "fail", description: "Trigger an immediate cron failure incident" },
        ],
        default: "ok",
      },
      // Shared Parameters
      {
        displayName: "Monitor ID",
        name: "monitorId",
        type: "string",
        default: "",
        required: true,
        displayOptions: {
          show: { resource: ["monitor"], operation: ["pause", "resume", "probe", "delete"] },
        },
      },
      {
        displayName: "Friendly Name",
        name: "friendlyName",
        type: "string",
        default: "",
        required: true,
        displayOptions: { show: { resource: ["monitor"], operation: ["create"] } },
      },
      {
        displayName: "Target URL / Host",
        name: "targetUrl",
        type: "string",
        default: "https://",
        required: true,
        displayOptions: { show: { resource: ["monitor"], operation: ["create"] } },
      },
      {
        displayName: "Monitor Type",
        name: "monitorType",
        type: "options",
        options: [
          { name: "HTTP(S)", value: "http" },
          { name: "Keyword", value: "keyword" },
          { name: "API JSON", value: "api" },
          { name: "WebSocket", value: "websocket" },
          { name: "TCP Port", value: "port" },
          { name: "Ping", value: "ping" },
          { name: "DNS", value: "dns" },
          { name: "Heartbeat / Cron", value: "heartbeat" },
        ],
        default: "http",
        displayOptions: { show: { resource: ["monitor"], operation: ["create"] } },
      },
      {
        displayName: "Interval (Seconds)",
        name: "intervalSec",
        type: "number",
        default: 60,
        displayOptions: { show: { resource: ["monitor"], operation: ["create"] } },
      },
      {
        displayName: "Incident ID",
        name: "incidentId",
        type: "string",
        default: "",
        required: true,
        displayOptions: { show: { resource: ["incident"], operation: ["acknowledge", "resolve"] } },
      },
      {
        displayName: "Deploy Title",
        name: "deployTitle",
        type: "string",
        default: "",
        required: true,
        displayOptions: { show: { resource: ["deploy"], operation: ["record"] } },
      },
      {
        displayName: "Version",
        name: "deployVersion",
        type: "string",
        default: "",
        displayOptions: { show: { resource: ["deploy"], operation: ["record"] } },
      },
      {
        displayName: "Environment",
        name: "deployEnvironment",
        type: "string",
        default: "production",
        displayOptions: { show: { resource: ["deploy"], operation: ["record"] } },
      },
      {
        displayName: "Target URL or Domain",
        name: "diagnosticTarget",
        type: "string",
        default: "https://alertondown.com",
        required: true,
        displayOptions: { show: { resource: ["diagnostic"] } },
      },
      {
        displayName: "Heartbeat Token",
        name: "heartbeatToken",
        type: "string",
        default: "",
        required: true,
        description: "The heartbeat token from your AlertOnDown Heartbeat monitor (/hb/<token>)",
        displayOptions: { show: { resource: ["heartbeat"] } },
      },
      {
        displayName: "Message / Output (Optional)",
        name: "heartbeatMessage",
        type: "string",
        default: "",
        displayOptions: { show: { resource: ["heartbeat"], operation: ["fail", "ok"] } },
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];

    let baseUrl = "https://alertondown.com";
    let apiKey = "";
    try {
      const creds = await this.getCredentials("alertOnDownApi");
      if (creds?.baseUrl) baseUrl = String(creds.baseUrl).replace(/\/+$/, "");
      if (creds?.apiKey) apiKey = String(creds.apiKey).trim();
    } catch {
      // Credentials optional for free diagnostics and heartbeat pings
    }

    for (let i = 0; i < items.length; i++) {
      const resource = this.getNodeParameter("resource", i) as string;
      const operation = this.getNodeParameter("operation", i) as string;
      const headers: IDataObject = { "Content-Type": "application/json" };

      let method: "GET" | "POST" | "PATCH" | "DELETE" = "GET";
      let url = "";
      let body: IDataObject | undefined;

      if (resource === "diagnostic") {
        method = "POST";
        url = `${baseUrl}/api/v1/tools/check`;
        body = {
          mode: operation,
          target: this.getNodeParameter("diagnosticTarget", i) as string,
        };
      } else if (resource === "heartbeat") {
        const token = encodeURIComponent(this.getNodeParameter("heartbeatToken", i) as string);
        method = "POST";
        const suffix = operation === "ok" ? "" : `/${operation}`;
        url = `${baseUrl}/hb/${token}${suffix}`;
        const msg = operation !== "start" ? (this.getNodeParameter("heartbeatMessage", i, "") as string) : "";
        body = { status: operation, ...(msg ? { message: msg } : {}) };
      } else {
        if (!apiKey) {
          throw new Error("AlertOnDown API credentials are required for workspace Monitor, Incident, and Deploy operations.");
        }
        headers.Authorization = `Bearer ${apiKey}`;

        if (resource === "monitor") {
          if (operation === "getAll") {
            method = "GET";
            url = `${baseUrl}/api/v1/monitors`;
          } else if (operation === "create") {
            method = "POST";
            url = `${baseUrl}/api/v1/monitors`;
            body = {
              friendlyName: this.getNodeParameter("friendlyName", i) as string,
              targetUrl: this.getNodeParameter("targetUrl", i) as string,
              monitorType: this.getNodeParameter("monitorType", i) as string,
              intervalSec: this.getNodeParameter("intervalSec", i) as number,
            };
          } else if (operation === "pause" || operation === "resume") {
            const id = encodeURIComponent(this.getNodeParameter("monitorId", i) as string);
            method = "PATCH";
            url = `${baseUrl}/api/v1/monitors/${id}`;
            body = { status: operation === "pause" ? "paused" : "up" };
          } else if (operation === "probe") {
            const id = encodeURIComponent(this.getNodeParameter("monitorId", i) as string);
            method = "POST";
            url = `${baseUrl}/api/v1/monitors/${id}/probe`;
          } else if (operation === "delete") {
            const id = encodeURIComponent(this.getNodeParameter("monitorId", i) as string);
            method = "DELETE";
            url = `${baseUrl}/api/v1/monitors/${id}`;
          }
        } else if (resource === "incident") {
          if (operation === "getAll") {
            method = "GET";
            url = `${baseUrl}/api/v1/incidents`;
          } else {
            const id = encodeURIComponent(this.getNodeParameter("incidentId", i) as string);
            method = "POST";
            url = `${baseUrl}/api/v1/incidents/${id}/${operation}`;
          }
        } else if (resource === "deploy") {
          method = "POST";
          url = `${baseUrl}/api/v1/deploys`;
          body = {
            title: this.getNodeParameter("deployTitle", i) as string,
            version: this.getNodeParameter("deployVersion", i) as string,
            environment: this.getNodeParameter("deployEnvironment", i) as string,
          };
        }
      }

      const responseData = await this.helpers.httpRequest({
        method,
        url,
        headers,
        body,
        json: true,
      });

      returnData.push({
        json: (responseData ?? { ok: true }) as IDataObject,
        pairedItem: { item: i },
      });
    }

    return [returnData];
  }
}
