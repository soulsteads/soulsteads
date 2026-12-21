class SoulsteadsAgentHome < Formula
  desc "Create and manage local, Git-tracked agent homes"
  homepage "https://github.com/soulsteads/soulsteads-agent-home"
  url "https://github.com/soulsteads/soulsteads-agent-home/releases/download/v0.4.0/soulsteads-0.4.0-py3-none-any.whl"
  version "0.4.0"
  sha256 "6074b83e402ce5f70984a3ecde6ce27cec0a7898c8a47e9dc719b6e457efb27e"
  license "Apache-2.0"

  depends_on "python@3.11"

  def install
    python = Formula["python@3.11"].opt_bin/"python3.11"
    # A keg installed without its post-install step can still seed a private
    # venv with ensurepip. Avoid Brew's keg-wide pip and prefix command links.
    system python, "-Im", "venv", libexec
    wheel = buildpath/"soulsteads-0.4.0-py3-none-any.whl"
    cp cached_download, wheel
    system libexec/"bin/python", "-Im", "pip", "install", "--no-index", "--no-deps", wheel
    bin.install_symlink libexec/"bin/soulsteads"

    licenses = libexec.glob("lib/python*/site-packages/soulsteads-*.dist-info/licenses").first
    odie "Agent Home wheel is missing its license files" unless licenses && (licenses/"LICENSE").file? && (licenses/"NOTICE").file?
    pkgshare.install licenses/"LICENSE", licenses/"NOTICE"
  end

  test do
    # The CLI walks from the filesystem root when publishing; that is checked
    # separately in CI, under an ordinary user with a disposable home.
    system bin/"soulsteads", "--help"
    %w[LICENSE NOTICE].each do |entry|
      assert_path_exists pkgshare/entry
    end
  end
end
