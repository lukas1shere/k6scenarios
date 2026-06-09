import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    ramping_vus_demo: {
      executor: "ramping-vus",
      startVUs: 0, // start with no users
      stages: [
        { duration: "30s", target: 10 }, // ramp up: 0 -> 10 VUs over 30s
        { duration: "30s", target: 10 }, // hold: stay at 10 VUs for 30s
        { duration: "15s", target: 0 }, // ramp down: 10 -> 0 VUs over 15s
      ],
      gracefulRampDown: "10s", // let in-flight iterations finish when scaling down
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
