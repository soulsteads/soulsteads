class SoulsteadsAgentGateway < Formula
  desc "Install the Soulsteads gateway CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-gateway"
  version "0.2.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-gateway/releases/download/v0.2.0/soulsteads-agent-gateway-linux-x86_64.tar.gz"
      sha256 "4dfe628f08166abbeeb8fb5f68215ff0eb6e481d32e3700d4f14a3013c59d4dd"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-gateway/releases/download/v0.2.0/soulsteads-agent-gateway-linux-aarch64.tar.gz"
      sha256 "32f12a6e0819f5f11a2a981655e8c5806429cbdff4efeb9a11946c9fcdcc5698"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-gateway/releases/download/v0.2.0/soulsteads-agent-gateway-macos-x86_64.tar.gz"
      sha256 "63284bac1ca7840071be7d3cb2bdbbd7d25486275f5be49ce5bf5715f09f932d"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-gateway/releases/download/v0.2.0/soulsteads-agent-gateway-macos-arm64.tar.gz"
      sha256 "94a0610cd7b2ff3cb9dffdbfba39a00627be19cdc2c7024f91e10bcbbe924059"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.38 or newer." unless actual && Version.new(actual) >= Version.new("2.38")
      bin.install "soulsteads-agent-gateway"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.38 or newer." unless actual && Version.new(actual) >= Version.new("2.38")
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
