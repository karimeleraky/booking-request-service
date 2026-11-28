// Prepares Floci for trying the whole system on your PC (safe to run again):
//   - creates the tables Packages, BookingRequests, StatusHistory if they are missing
//   - adds 2 published sample packages so there is something to book
// Usage (Floci must be running):  node scripts/local-setup.js
const { DynamoDBClient, CreateTableCommand, ListTablesCommand } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({
  region: "us-east-1",
  endpoint: process.env.AWS_ENDPOINT || "http://localhost:4566",
  credentials: { accessKeyId: "test", secretAccessKey: "test" }
});
const db = DynamoDBDocumentClient.from(client);

const TABLES = [
  { TableName: "Packages", keys: [["packageId", "HASH"]] },
  { TableName: "BookingRequests", keys: [["requestID", "HASH"]] },
  { TableName: "StatusHistory", keys: [["requestID", "HASH"], ["changedAt", "RANGE"]] }
];

const SAMPLE_PACKAGES = [
  {
    packageId: "PKG-LUXOR", title: "Luxor & Aswan Nile Cruise", destination: "Luxor",
    itinerary: ["Karnak Temple", "Valley of the Kings", "Nile cruise to Aswan"],
    startDate: "2026-12-20", endDate: "2026-12-25", price: 12500, totalSeats: 20, seatsLeft: 20, isPublished: true
  },
  {
    packageId: "PKG-DAHAB", title: "Dahab Diving Weekend", destination: "Dahab",
    itinerary: ["Blue Hole dive", "Canyon dive", "Bedouin dinner"],
    startDate: "2027-01-08", endDate: "2027-01-10", price: 4800, totalSeats: 10, seatsLeft: 10, isPublished: true
  }
];

async function main() {
  const existing = (await client.send(new ListTablesCommand({}))).TableNames || [];
  for (const t of TABLES) {
    if (existing.includes(t.TableName)) {
      console.log(`Table ${t.TableName}: already exists`);
      continue;
    }
    await client.send(new CreateTableCommand({
      TableName: t.TableName,
      AttributeDefinitions: t.keys.map(([name]) => ({ AttributeName: name, AttributeType: "S" })),
      KeySchema: t.keys.map(([name, type]) => ({ AttributeName: name, KeyType: type })),
      BillingMode: "PAY_PER_REQUEST"
    }));
    console.log(`Table ${t.TableName}: created`);
  }
  for (const pkg of SAMPLE_PACKAGES) {
    await db.send(new PutCommand({ TableName: "Packages", Item: pkg }));
    console.log(`Sample package ${pkg.packageId} (${pkg.title}): ${pkg.seatsLeft} seats, published`);
  }
  console.log("Done. Start the package service and the booking service next.");
}

main().catch((error) => {
  console.error("Setup failed:", error.message);
  console.error("Is Floci running?  docker compose -f infra/floci/docker-compose.yml up -d");
  process.exit(1);
});
