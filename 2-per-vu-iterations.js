import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    per_vu_iterations_demo: {
      executor: "per-vu-iterations",
      vus: 5, // 5 virtual users
      iterations: 40, // EACH VU runs 40 times (5 x 40 = 200 total)
      maxDuration: "2m", // safety timeout
    },
  },
};

export default function () {
  const res = http.get("https://randomuser.me/api/");

  let user = null;
  try {
    user = res.json("results")[0];
  } catch (e) {
    user = null;
  }

  const first = user?.name?.first;
  const last = user?.name?.last;
  const email = user?.email;
  const username = user?.login?.username;
  const picture = user?.picture?.medium;

  if (__VU === 1 && __ITER === 0) {
    console.log(`Correlated -> ${first} ${last} | ${username} | ${email} | ${picture}`);
  }

  check(res, {
    "status is 200": (r) => r.status === 200,
    "has first name": () => !!first,
    "has last name": () => !!last,
    "has email": () => !!email,
    "has username": () => !!username,
    "has picture.medium": () => !!picture,
  });

  sleep(1);
}
