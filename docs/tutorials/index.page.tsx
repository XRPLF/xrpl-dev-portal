import { TutorialsLanding } from "../../@theme/components/Tutorials/TutorialsLanding"

export const frontmatter = {
  seo: {
    title: "Tutorials",
    description:
      "Learn how to get started building on the XRP Ledger with these helpful crypto wallet and blockchain tutorials for developers.",
  },
}

export default function TutorialsIndex() {
  return <TutorialsLanding />
}
