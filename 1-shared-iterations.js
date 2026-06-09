import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    shared_iterations_demo: {
      executor: "shared-iterations",
      vus: 5, // 5 VUs working in parallel
      iterations: 200, // 200 requests total, shared among the 5 VUs (~40 each)
      maxDuration: "2m", // safety timeout
    },
  },
};

export default function () {
  const res = http.get("https://randomuser.me/api/");

  // --- CORRELATION: pull the 5 fields out of the JSON response ---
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

  // Print the extracted values once so you can SEE correlation working.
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

  sleep(1); // simulate a real user pausing between requests
}
