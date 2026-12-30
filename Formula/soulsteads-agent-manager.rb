class SoulsteadsAgentManager < Formula
  desc "Install the Soulsteads manager CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-manager"
  version "0.4.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-manager/releases/download/v0.4.0/soulsteads-agent-manager-v0.4.0-linux-x86_64.tar.gz"
      sha256 "140014dee22c051c4c3a109127d9d11d7a60aed65ffc25755227c672782a5052"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-manager/releases/download/v0.4.0/soulsteads-agent-manager-v0.4.0-linux-aarch64.tar.gz"
      sha256 "f7ad107ad75b53aabc913d8c1a2e9bb8bf3694c4b19379508fe96d762f29c3e2"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-manager/releases/download/v0.4.0/soulsteads-agent-manager-v0.4.0-macos-arm64.tar.gz"
      sha256 "1bb388164e79fad48c8cf988e8002ae2897f27523c855f806674df0135dff259"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-manager/releases/download/v0.4.0/soulsteads-agent-manager-v0.4.0-macos-x86_64.tar.gz"
      sha256 "9ca1d0591fbd6614ca17e4cdac419c3250b8de4cc3a613d2336f6b14d78c94b3"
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
