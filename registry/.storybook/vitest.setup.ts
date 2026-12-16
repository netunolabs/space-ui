import { configure } from "storybook/test"

// findBy and waitFor wait up to 3 s: the CI runner has 2 vCPUs and runs almost 2,000 stories.
configure({ asyncUtilTimeout: 3000 })
