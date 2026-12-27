install_directory() {
  local path=$1 action=${2:-check} rest part next parent=/ owner=0 mode metadata identity
  local error="Unsafe install directory: $path. Use an absolute user-owned path without symlink or group/world-writable components."
  if [[ $action == temp ]]; then
    error="Unsafe temporary directory: $path. Set TMPDIR to a private directory you own or use the system temporary directory."
  fi
  [[ $path == /* && $path != */ && $path != *//* && $path != *$'\n'* && $path != *$'\r'* ]] || die "$error"
  rest=${path#/}
  while [[ -n $rest ]]; do
    part=${rest%%/*}
    if [[ $rest == */* ]]; then rest=${rest#*/}; else rest=; fi
    [[ $part != . && $part != .. ]] || die "$error"
    next=${parent%/}/$part
    [[ ! -L $next ]] || die "$error"
    if [[ ! -e $next ]]; then
      [[ $owner == "$EUID" && $action != existing && $action != temp ]] || die "$error"
      if [[ $action == create ]]; then
        # Concurrent installs may have made the same directory. Check it below.
        mkdir -m 700 -- "$next" 2>/dev/null || [[ -d $next ]] || die "Cannot create install directory: $next"
      else
        parent=$next
        continue
      fi
    fi
    [[ -d $next && ! -L $next ]] || die "$error"
    metadata=$(stat "${stat_args[@]}" "$next") || die "$error"
    read -r owner mode identity <<< "$metadata"
    [[ $mode =~ ^[0-7]{1,4}$ && ( $owner == 0 || $owner == "$EUID" ) ]] || die "$error"
    # Only the download scratch parent may be a root-owned sticky directory.
    if [[ $action == temp && -z $rest && $owner == 0 ]] && (( (8#$mode & 01000) != 0 )); then return; fi
    (( (8#$mode & 0022) == 0 )) || die "$error"
    parent=$next
  done
  [[ $owner == "$EUID" ]] || die "$error"
  if [[ $action == create || $action == existing ]]; then printf '%s\n' "$identity"; fi
}

publish_file() (
  source=$1 directory=$2 mode=$3
  name=${source##*/}
  destination=$directory/$name
  identity=$(install_directory "$directory" create)
  cd -P -- "$directory"
  [[ $(stat "${stat_args[@]}" .) == *" $identity" ]] || die "Install directory changed: $directory"
  stage=$(mktemp -d ./.soulsteads-install.XXXXXXXX)
  trap 'rm -rf -- "$stage"' EXIT
  install -m "$mode" -- "$source" "$stage/$name"
  [[ $(install_directory "$directory" existing) == "$identity" ]] || die "Install directory changed: $directory"
  if ln -- "$stage/$name" . 2>/dev/null; then
    [[ ! -L $name && $name -ef $stage/$name && $(install_directory "$directory" existing) == "$identity" ]] \
      || die "Could not verify publication: $destination"
    return
  fi
  if [[ -f $name && ! -L $name && ( $mode != 0755 || -x $name ) ]] &&
    cmp -s -- "$source" "./$name" && [[ $(install_directory "$directory" existing) == "$identity" ]]; then
    return
  fi
  if [[ -e $name || -L $name ]]; then
    die "Refusing to overwrite $destination. Move the existing entry aside and retry if you want this release."
  fi
  die "Could not publish $destination. Check the destination permissions and filesystem."
)
