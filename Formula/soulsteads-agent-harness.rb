class SoulsteadsAgentHarness < Formula
  desc "Install the Soulsteads harness CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-harness"
  version "0.2.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-harness/releases/download/v0.2.0/soulsteads-harness-0.2.0-linux-amd64.tar.gz"
      sha256 "7e5fc14a871b8119b8a6269049757813a1dd38e39c17e2439dea3700b6bb7e91"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-harness/releases/download/v0.2.0/soulsteads-harness-0.2.0-linux-arm64.tar.gz"
      sha256 "ac4f7288a22f0f80e2e7c174249d0fc8f1c60d64c9afd223793825833cd96bc9"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-harness/releases/download/v0.2.0/soulsteads-harness-0.2.0-macos-x86_64.tar.gz"
      sha256 "ed513005423ec7e5148fb5a43bc9f3b8567dfded6f6233324c4caf0f6913bc3e"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-harness/releases/download/v0.2.0/soulsteads-harness-0.2.0-macos-arm64.tar.gz"
      sha256 "791676680ec776c64d68014ee8bde0e219a8cd26ea0ae7db2270fabbc59c77da"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-harness"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-harness"
    elsif platform == "macos-x86_64"
      bin.install "soulsteads-harness"
    elsif platform == "macos-arm64"
      bin.install "soulsteads-harness"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "THIRD-PARTY-NOTICES", "THIRD-PARTY-NOTICES.sha256"
  end

  test do
    system bin/"soulsteads-harness", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES.sha256"
  end
end
