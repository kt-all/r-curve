# Working on R Curve

Use a separate branch for each task. Keep the app in `docs/` static and dependency free. Keep all trade data in memory and use fictional examples only. Do not add analytics, network calls or persistent storage.

Test calculation changes in `tests/curve.test.mjs`. Run `node --test` and `node --check docs/app.mjs`. For UI changes, check the example, invalid input and both chart views in a browser. Review the staged diff. Push only the requested files to your branch and open a pull request when asked to publish. Leave merging to the owner.
