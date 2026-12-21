class SoulsteadsAcp < Formula
  desc "Install the Soulsteads acp CLI"
  homepage "https://github.com/soulsteads/soulsteads-acp"
  version "0.2.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-acp/releases/download/v0.2.0/soulsteads-acp-v0.2.0-linux-x86_64.tar.gz"
      sha256 "eb35b54caa87f4a6de20dd4b98d76005c537c0892310abfba570696248dc92ed"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-acp/releases/download/v0.2.0/soulsteads-acp-v0.2.0-linux-aarch64.tar.gz"
      sha256 "8286ad3ef84593d1940514c505c79eb45a021c265d29edccf02ab096a7883ab7"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-acp/releases/download/v0.2.0/soulsteads-acp-v0.2.0-macos-arm64.tar.gz"
      sha256 "e7e8b63c589d4da0a14d6059b07d8de84a866b1cd8c4b3491fbfb85869ef4177"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-acp/releases/download/v0.2.0/soulsteads-acp-v0.2.0-macos-x86_64.tar.gz"
      sha256 "018105f011d5cfc219d9717694f2a7056f8e32991cb109215d1c3468df73a174"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-acp"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-acp"
    elsif platform == "macos-arm64"
      bin.install "soulsteads-acp"
    elsif platform == "macos-x86_64"
      bin.install "soulsteads-acp"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "THIRD-PARTY-NOTICES", "THIRD-PARTY-NOTICES.sha256"
  end

  test do
    system bin/"soulsteads-acp", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES.sha256"
  end
end
