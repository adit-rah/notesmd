#!/usr/bin/env bash
# Cut a release: bump the patch version, then create and push a matching tag.
# Pushing the v* tag triggers .github/workflows/release.yml, which builds and
# publishes the installers to a GitHub Release for that tag.
#
# Usage:  ./scripts/release.sh
set -euo pipefail

cd "$(dirname "$0")/.."

# Require a clean tree: the tag must capture exactly what's committed, and the
# version bump should be the only change in the release commit.
if [ -n "$(git status --porcelain)" ]; then
  echo "error: working tree is dirty — commit or stash changes first." >&2
  exit 1
fi

# Next version = highest existing v* tag with its patch bumped (falls back to
# package.json on a repo with no tags yet).
latest="$(git tag --list 'v*' --sort=-v:refname | head -n1)"
[ -n "$latest" ] || latest="v$(node -p "require('./package.json').version")"

IFS=. read -r major minor patch <<EOF
${latest#v}
EOF
next="$major.$minor.$((patch + 1))"
tag="v$next"

if git rev-parse -q --verify "refs/tags/$tag" >/dev/null; then
  echo "error: tag $tag already exists." >&2
  exit 1
fi

echo "Releasing $tag (previous: $latest)"

# Keep package.json in lockstep so the built installers are named for this tag.
npm version "$next" --no-git-tag-version >/dev/null
git commit -aqm "Release $tag"
git tag -a "$tag" -m "Release $tag"
git push -q origin HEAD "$tag"

url="$(git remote get-url origin | sed -E 's#git@github.com:#https://github.com/#; s#\.git$##')"
echo "Pushed $tag. Track the build at $url/actions"
