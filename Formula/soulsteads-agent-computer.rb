class SoulsteadsAgentComputer < Formula
  desc "Install the Soulsteads computer CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-computer"
  version "0.2.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-computer/releases/download/v0.2.0/agent-computer-v0.2.0-x86_64-unknown-linux-gnu.tar.gz"
      sha256 "a501f4117998b9277d91cd9b36b9d16d1395931f4e0da7b5d940318b099909ce"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-computer/releases/download/v0.2.0/agent-computer-v0.2.0-aarch64-unknown-linux-gnu.tar.gz"
      sha256 "53a4e5ce698c5e56669bc999e1fb81ff7a76bad009315c2e11710adc48731b9f"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-computer/releases/download/v0.2.0/agent-computer-v0.2.0-aarch64-apple-darwin.tar.gz"
      sha256 "9ee10645223f2c06e8d1ce86b4a8dcbc903fe826a15324ae0bab90578dba45b8"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-computer/releases/download/v0.2.0/agent-computer-v0.2.0-x86_64-apple-darwin.tar.gz"
      sha256 "c2d331ef5503b60590da2d542b75bbdc1a8f403dd94a0a6e0246d8a9f0ee9a45"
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
    pkgshare.install "LICENSE", "THIRD-PARTY-NOTICES", "THIRD-PARTY-NOTICES.sha256"
  end

  test do
    system bin/"agent-computer", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES.sha256"
  end
end
