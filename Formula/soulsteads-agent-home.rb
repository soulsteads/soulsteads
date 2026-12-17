class SoulsteadsAgentHome < Formula
  desc "Create and manage local, Git-tracked agent homes"
  homepage "https://github.com/soulsteads/soulsteads-agent-home"
  url "https://github.com/soulsteads/soulsteads-agent-home/releases/download/v0.3.0/soulsteads-0.3.0-py3-none-any.whl"
  version "0.3.0"
  sha256 "6561dcc75b637e4b995ccadd49d9e88997e8753c5ed66416e04f8d446f0c5546"
  license "Apache-2.0"

  include Language::Python::Virtualenv

  depends_on "python@3.11"

  def install
    virtualenv = virtualenv_create(libexec, "python3.11")
    wheel = buildpath/"soulsteads-0.3.0-py3-none-any.whl"
    cp cached_download, wheel
    virtualenv.pip_install_and_link wheel, build_isolation: false

    licenses = libexec.glob("lib/python*/site-packages/soulsteads-*.dist-info/licenses").first
    odie "Agent Home wheel is missing its license files" unless licenses && (licenses/"LICENSE").file? && (licenses/"NOTICE").file?
    pkgshare.install licenses/"LICENSE", licenses/"NOTICE"
  end

  test do
    homes = testpath/"homes"
    system bin/"soulsteads", "--agents-dir", homes, "create", "brew-smoke", "--runtime", "opencode"
    system bin/"soulsteads", "--agents-dir", homes, "verify", "brew-smoke"
    assert_path_exists homes/"brew-smoke"/"soulsteads.json"
    %w[LICENSE NOTICE].each do |entry|
      assert_path_exists pkgshare/entry
    end
  end
end
