---
seo:
    description: Standard request format, with examples, for the WebSocket, JSON-RPC, and Commandline interfaces.
---
# Request Formatting

## Example Request

{% tabs %}

{% tab label="WebSocket" %}
```json
{
  "id": "example_ws_request_1",
  "command": "account_info",
  "account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
  "ledger_index": "validated",
  "api_version": 2
}
```
{% /tab %}

{% tab label="JSON-RPC" %}
```json
POST http://s1.ripple.com:51234/
Content-Type: application/json

{
    "method": "account_info",
    "params": [
        {
            "account": "r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59",
            "ledger_index": "validated",
            "api_version": 2
        }
    ]
}
```
{% /tab %}

{% tab label="Commandline" %}
```sh
xrpld account_info r9cZA1mLK5R5Am25ArfXFmqgNwjZgnfk59 validated
```
{% /tab %}

{% /tabs %}


## WebSocket Format  

After you open a WebSocket to the `xrpld` server, you can send commands as a [JSON](https://en.wikipedia.org/wiki/JSON) object with the following fields:

| Field               | Type      | Description                                |
|:--------------------|:----------|:-------------------------------------------|
| `command`           | String    | The name of the [API method](../public-api-methods/index.md). |
| `id`                | (Various) | _(Optional)_ A unique value to identify this request. The response to this request uses the same `id` field. This way, even if responses arrive out of order, you know which request prompted which response. |
| `api_version`       | Number    | _(Optional)_ The API version to use. For details, see [API Versioning](../index.md#api-versioning). |
| (Method Parameters) | (Various) | Provide any parameters to the method at the top level. |

See [Response Formatting](response-formatting.md) for the response from the server.

### WebSocket request size limit

A WebSocket request can be up to 1,000,000 bytes. For anything larger, the server refuses the request by closing the connection with the close code `1009` and doesn't send an error response. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}New in: xrpld 3.5.0{% /badge %}

## JSON-RPC Format

To make a JSON-RPC request, send an HTTP **POST** request to the root path (`/`) on the port and IP where the `xrpld` server is listening for JSON-RPC connections. You can use HTTP/1.0 or HTTP/1.1. If you use HTTPS, you should use TLS version 1.2. For security reasons, `rippled` _does not support_ SSL version 3 or earlier.

Always include a `Content-Type` header with the value `application/json`.

If you plan on making multiple requests, use [Keep-Alives](http://tools.ietf.org/html/rfc7230#section-6.3) so that you do not have to close and re-open the connection in between requests. <!-- SPELLING_IGNORE: alives -->

Send request body as a [JSON](https://en.wikipedia.org/wiki/JSON) object with the following fields:


| Field               | Type      | Description                                |
|:--------------------|:----------|:-------------------------------------------|
| `method`            | String    | The name of the [API method](../public-api-methods/index.md). |
| `params`            | Array     | _(Optional)_ A **one-item array** containing a nested JSON object with the parameters to this method. You may omit this field if the method does not require any parameters. |

The object inside the `params` array can contain the following fields:

| Field               | Type      | Description                                |
|:--------------------|:----------|:-------------------------------------------|
| `api_version`       | Number    | _(Optional)_ The API version to use. For details, see [API Versioning](../index.md#api-versioning). |
| (Method Parameters) | (Various) | Provide any parameters to the method here. |

See [Response Formatting](response-formatting.md) for the response from the server.

### JSON-RPC request size limit

A JSON-RPC request can be up to 1,000,000 bytes. For anything larger, the server rejects the request with HTTP status 400.

### Batch requests

To send several requests in one HTTP request, set `method` to `batch` and `params` to an array of requests. A batch can contain up to 100 requests (including on admin connections).

Unlike a single request, each request in a batch puts its parameters at the same level as its `method` field instead of in a nested `params` array. For example, this batch contains two requests:

```json
{
  "method": "batch",
  "params": [
    {"method": "server_info"},
    {"method": "ledger", "ledger_index": "validated"}
  ]
}
```

The response is an array that contains the response to each request, in order. The server refuses a larger batch with HTTP status 400 and the message `Batch has too many entries`. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}New in: xrpld 3.5.0{% /badge %}

If the server is too loaded to serve a request in the batch, it returns an error for that specific request and doesn't process the requests after it. The response then contains fewer entries than the original batch. {% badge href="https://xrpl.org/blog/2026/xrpld-3.5.0" %}New in: xrpld 3.5.0{% /badge %}

## Commandline Format

Put the API method name after any normal (dash-prefaced) commandline options, followed by a limited set of parameters, separated by spaces. For any parameter values that might contain spaces or other unusual characters, use single-quotes to encapsulate them. Not all methods have commandline API syntax. For more information, see [Commandline Usage](../../../infrastructure/commandline-usage.md#client-mode-options).

The commandline calls JSON-RPC, so its responses always match the JSON-RPC [response format](response-formatting.md).

The commandline always uses the latest [API version](../index.md#api-versioning).

{% admonition type="warning" name="Caution" %}The commandline interface is intended for administrative purposes only and is _not a supported API_. New versions of `xrpld` may introduce breaking changes to the commandline API without warning!{% /admonition %}

{% raw-partial file="/docs/_snippets/common-links.md" /%}
