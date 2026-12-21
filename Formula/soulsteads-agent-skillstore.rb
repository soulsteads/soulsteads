class SoulsteadsAgentSkillstore < Formula
  desc "Soulsteads Agent Skillstore"
  homepage "https://github.com/soulsteads/soulsteads-agent-skillstore"
  version "0.3.0"
  license "Apache-2.0"
  depends_on "python@3.12"
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-skillstore/releases/download/v0.3.0/soulsteads-agent-skillstore-0.3.0-macos-arm64.tar.gz"
      sha256 "be1fae8de60901afc3395318f479c67e1d51c63b741b0786ce7c69b2379555c4"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-skillstore/releases/download/v0.3.0/soulsteads-agent-skillstore-0.3.0-macos-x86_64.tar.gz"
      sha256 "77cbb3981b31a6e615205261e0fbff583206234d8426d7ef40b31b11c23d8a97"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-skillstore/releases/download/v0.3.0/soulsteads-agent-skillstore-0.3.0-linux-arm64.tar.gz"
      sha256 "0dbf3d63e73a91c64c9024aa41649c8828548caea82962697350252343eb571c"
    end
  end
  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-skillstore/releases/download/v0.3.0/soulsteads-agent-skillstore-0.3.0-linux-amd64.tar.gz"
      sha256 "9bd3834f667918394c455a6e53cfac12c161f7074c51465d5d00090e98b3a9a7"
    end
  end
  def install
    doc.install "LICENSE", "NOTICE"
    ENV["PYTHON"] = Formula["python@3.12"].opt_bin/"python3.12"
    libexec.mkpath
    system "bash", "install.sh", libexec/"stable"
    bin.install_symlink libexec/"stable/bin/soulsteads-skillstore"
    bin.install_symlink libexec/"stable/bin/skillstore"
  end
  test do
    system bin/"soulsteads-skillstore", "--help"
    system libexec/"stable/bin/python", "-I", "-c",
           "import pathlib, sys, yaml; assert pathlib.Path(yaml.__file__).resolve().is_relative_to(sys.prefix)"
  end
end
