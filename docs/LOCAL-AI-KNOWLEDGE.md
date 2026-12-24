# Élora local AI knowledge

## How it works

The local model is `elora-qwen:8b`, created from Qwen3 8B using
`ai/Modelfile`. The Modelfile sets a default system message and generation
parameters. Application features supply their own system instructions and
structured output contracts. Model weights are unchanged.

The site uses retrieval-augmented generation (RAG). The application reads
currently visible products, categories, active public coordinator services,
and the Help Center and refund policy. The existing product embedding worker
maintains product vectors. The public knowledge worker refreshes embeddings
for other public sources every five minutes in memory. A local export of public
vectors can be loaded from `Web/App_Data/ai-knowledge/public-v1.json`. Content hashes
invalidate cached vectors when text changes. The next request checks current
visibility before using a source.

The assistant can cite the retrieved pages. If Ollama is unavailable, lookup
can fall back to keywords or a source excerpt. The celebration planner uses
live catalog selections and service estimates as context. Shop drafts use
the signed-in shop's own product and order aggregates.

## Data boundaries

Customer orders and bookings remain behind the existing authenticated tools.
Gift profiles and calendars require consent. Passwords, payment details,
private messages, identity records and other customers' data are not included
in the public knowledge index. The application does not export a training
dataset or modify model weights.

## Setup on another machine

Install Ollama, pull `qwen3:8b` and `bge-m3`, then run from the solution root:

```powershell
ollama create elora-qwen:8b -f .\ai\Modelfile
```

The `LocalInference` section in `Web/appsettings.json` selects the local
model and server. Restart the web application after changing configuration.
The existing database and Ollama service must be reachable. The public
knowledge cache is rebuilt after restart.

To refresh the local public index from the configured database, run from the
solution root:

```powershell
dotnet run --project .\ai\Indexer\Elora.Indexer.csproj -- "$((Resolve-Path .\Web).Path)"
```

The indexer reads public rows, sends their text to the loopback Ollama
embedding endpoint, and writes hashes and vectors to the ignored App_Data
directory. It does not start the web host or update the database. Restart the
web application to load the new code and index.

