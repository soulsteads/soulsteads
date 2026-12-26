class SoulsteadsAgentHarness < Formula
  desc "Install the Soulsteads harness CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-harness"
  version "0.3.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-harness/releases/download/v0.3.0/soulsteads-harness-0.3.0-linux-amd64.tar.gz"
      sha256 "aea0deb4513416cb966df64493e5c967e255cf2659fbc7a93290f01877214e6c"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-harness/releases/download/v0.3.0/soulsteads-harness-0.3.0-linux-arm64.tar.gz"
      sha256 "74cc87d0d18832a43b57e123b857b0f5ba45bcece649e8817ca03ab1a6958f62"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-harness/releases/download/v0.3.0/soulsteads-harness-0.3.0-macos-x86_64.tar.gz"
      sha256 "c8cd5172040772afcdcad9fcd0c32efaf777194e7f24682732fe2ef6cc042161"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-harness/releases/download/v0.3.0/soulsteads-harness-0.3.0-macos-arm64.tar.gz"
      sha256 "0b2bbaa5d4d6625783e0fcacada211ec3bf39cbb0b617aef3c122f9d2a4cac07"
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
