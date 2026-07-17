import dns from "node:dns/promises";

try {
  const records = await dns.resolveSrv(
    "_mongodb._tcp.cluster1.tieruup.mongodb.net",
  );
  console.log(records);
} catch (err) {
  console.error(err);
}
