if (!(process.env.npm_config_user_agent || "").startsWith("pnpm/")) {
  console.error(
    "\nThis project uses pnpm. Run `pnpm install` instead (https://pnpm.io/installation).\n",
  );
  process.exit(1);
}
