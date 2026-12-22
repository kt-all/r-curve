# R Curve

Plot a list of trade results and see how far the running total fell after each peak. The calculations run in the browser. The app has no analytics, accounts or storage.

[Open R Curve](https://kt-all.github.io/r-curve/)

[![Example of a 2.5R drawdown between trades 12 and 15](preview.svg)](https://kt-all.github.io/r-curve/)

## Try it

Paste a column of results, oldest first. One R is the amount you risked on that trade.

```text
+2, -1, 0, +1.5, -0.5
```

The example ends at +2R. Two of five trades won, so the win rate is 40%. The largest drop from a previous high is 1R. A break-even trade counts toward the total number of trades.

Switch to **Drawdown** to see how far each point sits below the previous high. The starting high is zero. Drag across the chart or focus it and use the arrow keys to inspect a trade. Export CSV includes each result, running total and drawdown.

Enter up to 5,000 results using decimal points and up to four decimal places. The chart at the top of this page uses fictional data.

## Run locally

Clone the repository and serve the `docs` folder with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost:8000](http://127.0.0.1:8000). Run `node --test` with Node.js 22 or newer to check the calculations and CSV output. No package install is needed.
