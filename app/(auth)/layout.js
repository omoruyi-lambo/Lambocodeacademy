export const metadata = {
  title: {
    default: "Account",
    template: "%s · Lambo Code Academy",
  },
};

/**
 * Auth route group layout.
 * Each page inside (auth)/ renders its own AuthSplitLayout so individual
 * pages can supply their own left-panel headline, subtext and photo.
 * This layout simply passes children through without wrapping them.
 */
export default function AuthLayout({ children }) {
  return children;
}
