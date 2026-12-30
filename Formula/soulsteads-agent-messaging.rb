class SoulsteadsAgentMessaging < Formula
  desc "Install the Soulsteads messaging CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-messaging"
  version "0.9.1"
  license "Apache-2.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-messaging/releases/download/v0.9.1/soulsteads-agent-messaging-v0.9.1-linux-x86_64.tar.gz"
      sha256 "ffeb4a079c8596792c6eb388aa7a4c04f5ca472a7ca60962c9f5a7fdf88b93bc"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-messaging/releases/download/v0.9.1/soulsteads-agent-messaging-v0.9.1-linux-aarch64.tar.gz"
      sha256 "d56af1b47762fdf6e88f7b49973996a4f23a5cb57276d403e308e17c7bb869d3"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-messaging/releases/download/v0.9.1/soulsteads-agent-messaging-v0.9.1-macos-arm64.tar.gz"
      sha256 "5674b672e9b07a6d598939bd381131543bb0ce944b559b1fc4489fe7220e70b1"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-messaging/releases/download/v0.9.1/soulsteads-agent-messaging-v0.9.1-macos-x86_64.tar.gz"
      sha256 "6bd16dfbc7ada0f4c0597411a276b61dbf679e81606bff306619550a59348648"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-messaging"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-messaging"
    elsif platform == "macos-arm64"
      bin.install "soulsteads-messaging"
    elsif platform == "macos-x86_64"
      bin.install "soulsteads-messaging"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "MPL-SOURCE.md", "dependency-notices"
  end

  test do
    system bin/"soulsteads-messaging", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"MPL-SOURCE.md"
    assert_path_exists pkgshare/"dependency-notices/INDEX.tsv"
  end
end
