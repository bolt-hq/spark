# Pull template updates

Spark is a template. Your boards, art, env vars, and Realtime Database are yours. Template updates arrive as new commits on `bolt-hq/spark`.

Add this repo as a second remote, then merge `main` when you want the new code:

```bash
git remote add spark-template https://github.com/bolt-hq/spark.git
git fetch spark-template
git merge spark-template/main
```

If Git stops on conflicts, they are usually in a board you edited or in `src/sync/adapter.ts` after you swapped the sync provider. Keep your version of those. Take the template version of files you did not mean to change.

Sold flags are not in Git. They stay in your database across updates.

Do not commit `.env` or `.env.local`. After a merge, run `npm install`, `npm test`, and `npm run build`, then redeploy. Republish `firebase.rules.json` if that file changed.

You can also copy a single file out of the template, for example a doc, without merging everything.
