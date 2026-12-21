class SoulsteadsAgentWorkboard < Formula
  desc "Install the Soulsteads workboard CLI"
  homepage "https://github.com/soulsteads/soulsteads-agent-workboard"
  version "0.5.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-workboard/releases/download/v0.5.0/soulsteads-agent-workboard-linux-x86_64.tar.gz"
      sha256 "24df7ab7f52292b6a3bcff2b7483242bde33898a4f176368b05e63d3fe688a01"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-workboard/releases/download/v0.5.0/soulsteads-agent-workboard-linux-aarch64.tar.gz"
      sha256 "37040782860d1331c3d303fac9b14ec9f10213a7c7238e887b7f23667b079f29"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-agent-workboard/releases/download/v0.5.0/soulsteads-agent-workboard-macos-arm64.tar.gz"
      sha256 "14fba49a71b105f22e1d463729223a7c6268f66ba9bcb7230524f629b58aa475"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-agent-workboard/releases/download/v0.5.0/soulsteads-agent-workboard-macos-x86_64.tar.gz"
      sha256 "e219faeae4957116049c04920d265d732bcc21bea8a58e272c4b59dd1a34ee1d"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-workboard"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-workboard"
    elsif platform == "macos-arm64"
      bin.install "soulsteads-workboard"
    elsif platform == "macos-x86_64"
      bin.install "soulsteads-workboard"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "dependency-notices"
  end

  test do
    system bin/"soulsteads-workboard", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"dependency-notices/INDEX.tsv"
  end
end
