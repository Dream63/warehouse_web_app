const supertest = require("supertest");
const { app } = require("../../");
const { authHeader } = require("./auth");

const agent = (user, pw) => {
  const header = authHeader(user, pw);
  const base = supertest(app);
  return {
    get: (url) => base.get(url).set("Authorization", header),
    post: (url) => base.post(url).set("Authorization", header),
    put: (url) => base.put(url).set("Authorization", header),
    delete: (url) => base.delete(url).set("Authorization", header),
  };
};

const raw = () => supertest(app);

module.exports = { agent, raw };
