class SoulsteadsAgentMessaging < Formula
  desc "Install the Soulsteads messaging CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-messaging"
  version "0.7.0"
  license "Apache-2.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-messaging/releases/download/v0.7.0/soulsteads-agent-messaging-v0.7.0-linux-x86_64.tar.gz"
      sha256 "700fc449de731091f72675c21985e68a0847ce11c74e040301b8b49a72d42275"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-messaging/releases/download/v0.7.0/soulsteads-agent-messaging-v0.7.0-linux-aarch64.tar.gz"
      sha256 "0165108b622331833ca8f58ad2670880b4e03433f4ca31fcf4dd3bef1e89816f"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-messaging/releases/download/v0.7.0/soulsteads-agent-messaging-v0.7.0-macos-arm64.tar.gz"
      sha256 "fd0f6ba3b84f0f63273bda1ed6455c7b4becad8218099c8140ca7558eefe6317"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-messaging/releases/download/v0.7.0/soulsteads-agent-messaging-v0.7.0-macos-x86_64.tar.gz"
      sha256 "694ca39b668aed1d73420b4dc3dec76a4aeec54d3c512250f348a6149b2d57dc"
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
