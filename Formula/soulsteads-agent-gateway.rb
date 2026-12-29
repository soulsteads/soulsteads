class SoulsteadsAgentGateway < Formula
  desc "Install the Soulsteads gateway CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-gateway"
  version "0.3.1"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-gateway/releases/download/v0.3.1/soulsteads-agent-gateway-linux-x86_64.tar.gz"
      sha256 "880421a7b0b42369f47d29f9bcad33e59597ab68a3e8c132bffb5571b56418f5"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-gateway/releases/download/v0.3.1/soulsteads-agent-gateway-linux-aarch64.tar.gz"
      sha256 "b5174c2fa7395a5ef160b766f0c86ad9f7dcb1c0e8afaa3f51c47db5c53ad8d0"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-gateway/releases/download/v0.3.1/soulsteads-agent-gateway-macos-x86_64.tar.gz"
      sha256 "da6e34eef9962db3e223c479528e0918ece1ee1cec43a28deba747c8ac93421c"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-gateway/releases/download/v0.3.1/soulsteads-agent-gateway-macos-arm64.tar.gz"
      sha256 "a34517eb9dc030f2400687ced90a24fb5452674beef032bf3d6943ace327745a"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-agent-gateway"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-agent-gateway"
    elsif platform == "macos-x86_64"
      bin.install "soulsteads-agent-gateway"
    elsif platform == "macos-arm64"
      bin.install "soulsteads-agent-gateway"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "MPL-SOURCE.md", "dependency-notices"
  end

  test do
    system bin/"soulsteads-agent-gateway", "--version"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"MPL-SOURCE.md"
    assert_path_exists pkgshare/"dependency-notices"
  end
end
