import { configure } from "storybook/test"

// Os findBy e waitFor esperam até 3 s: o runner da CI tem 2 vCPUs e roda quase 2.000 stories.
configure({ asyncUtilTimeout: 3000 })
