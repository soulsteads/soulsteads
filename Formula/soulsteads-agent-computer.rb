class SoulsteadsAgentComputer < Formula
  desc "Install the Soulsteads computer CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-computer"
  version "0.3.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-computer/releases/download/v0.3.0/agent-computer-v0.3.0-x86_64-unknown-linux-gnu.tar.gz"
      sha256 "3c69848229a62dc3b13984caae433b59c195cfab45c2bcf3f3ec168f3d463e46"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-computer/releases/download/v0.3.0/agent-computer-v0.3.0-aarch64-unknown-linux-gnu.tar.gz"
      sha256 "8fb2b7cc31865e6361e3a825e9148d9e3cd1e40b2a2ca3b7edf667a3c1d41f5a"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-computer/releases/download/v0.3.0/agent-computer-v0.3.0-aarch64-apple-darwin.tar.gz"
      sha256 "7979c9e785ba0175dcd1e2d0d29db905cb40a1a0f6936dc862a31b4f519ad615"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-computer/releases/download/v0.3.0/agent-computer-v0.3.0-x86_64-apple-darwin.tar.gz"
      sha256 "504b4e44b2d38966f15ce4d8aa6b684afbf9d5123608dd291533f19f79d5dea0"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "agent-computer"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "agent-computer"
    elsif platform == "macos-arm64"
      bin.install "agent-computer"
    elsif platform == "macos-x86_64"
      bin.install "agent-computer"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "THIRD-PARTY-NOTICES", "THIRD-PARTY-NOTICES.sha256"
  end

  test do
    system bin/"agent-computer", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES.sha256"
  end
end
