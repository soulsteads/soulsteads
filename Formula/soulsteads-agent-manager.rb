class SoulsteadsAgentManager < Formula
  desc "Install the Soulsteads manager CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-manager"
  version "0.2.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-manager/releases/download/v0.2.0/soulsteads-agent-manager-v0.2.0-linux-x86_64.tar.gz"
      sha256 "ed6a8909dd91202e614bde276e9f262c8b04ba536f5a14aa838315c5ee4ec511"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-manager/releases/download/v0.2.0/soulsteads-agent-manager-v0.2.0-linux-aarch64.tar.gz"
      sha256 "52b5c415b0681326f94d2474ae7510d6c6db7727a0e8ad0b68e8d1b47de960f8"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-manager/releases/download/v0.2.0/soulsteads-agent-manager-v0.2.0-macos-arm64.tar.gz"
      sha256 "d1d8066027a811296483696d458a0c98e1b42fdd6aea14ab670b647f0307bce3"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-manager/releases/download/v0.2.0/soulsteads-agent-manager-v0.2.0-macos-x86_64.tar.gz"
      sha256 "c5e6e61624dcd4f1ba2a1e711589e8701d6014ec689e936d7a6ee12a1e1a28d6"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "bin/soulsteads-agent-manager"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "bin/soulsteads-agent-manager"
    elsif platform == "macos-arm64"
      bin.install "bin/soulsteads-agent-manager"
    elsif platform == "macos-x86_64"
      bin.install "bin/soulsteads-agent-manager"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "dependency-notices"
  end

  test do
    system bin/"soulsteads-agent-manager", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"dependency-notices"
  end
end
