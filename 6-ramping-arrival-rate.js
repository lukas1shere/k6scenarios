import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    ramping_arrival_rate_demo: {
      executor: "ramping-arrival-rate",
      startRate: 1, // start at 1 iteration...
      timeUnit: "1s", // ...per second
      preAllocatedVUs: 5, // create 5 VUs before starting
      maxVUs: 30, // allow up to 30 VUs to hit the target rates
      stages: [
        { duration: "30s", target: 4 }, // ramp rate: 1 -> 4 req/s over 30s
        { duration: "30s", target: 4 }, // hold: 4 req/s for 30s
        { duration: "15s", target: 0 }, // ramp down: 4 -> 0 req/s over 15s
      ],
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

}