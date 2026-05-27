const TEST_USER = "tester";
const TEST_PW = "pw";

const authHeader = (user = TEST_USER, pw = TEST_PW) => {
  const encoded = Buffer.from(`${user}:${pw}`).toString("base64");
  return `Basic ${encoded}`;
};

module.exports = { authHeader, TEST_USER, TEST_PW };
