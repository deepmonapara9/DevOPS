# What is next

## Finish Phase 1

- **Day 3**: run the backup script by hand, then schedule it with cron and read its log.
- **Day 4**: break three things on purpose (a bad nginx config, a full disk, a permission problem), find each cause from the logs, fix it, and write it up.
- **Optional**: install fail2ban and compare the bot log before and after.
- **End of the phase**: terminate the server **and** delete the extra volume, so nothing keeps using credits. Stop the instance whenever it is not in use.

## After Phase 1

The full roadmap has seven phases. The next ones build on what this lab proved: Git and CI/CD, containers, Kubernetes on a local cluster, infrastructure as code, and monitoring.

## Account tasks still open

- Turn on 2-step verification for the AWS sign-in.
- Set a small monthly cost budget.
- Retry CloudShell once account verification completes.
