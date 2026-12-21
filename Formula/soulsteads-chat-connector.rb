class SoulsteadsChatConnector < Formula
  desc "Soulsteads Chat Connector browser and approval fixtures"
  homepage "https://github.com/soulsteads/soulsteads-chat-connector"
  version "0.2.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-chat-connector/releases/download/v0.2.0/soulsteads-chat-connector-v0.2.0-linux-x86_64.tar.gz"
      sha256 "c81477c3dbe2198bc929b7f30057a00e16955c35a24d4efa7f1b48b115685cfd"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-chat-connector/releases/download/v0.2.0/soulsteads-chat-connector-v0.2.0-linux-aarch64.tar.gz"
      sha256 "228f5f09cac748862025dc4403484d87c41b92fd7b7840ae24e51b2eb3f704a2"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-chat-connector/releases/download/v0.2.0/soulsteads-chat-connector-v0.2.0-macos-arm64.tar.gz"
      sha256 "1ccd9d71105943effd87932ea784d9911f4cf2fb8336f71e1dddbb77cfa8e1c2"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-chat-connector/releases/download/v0.2.0/soulsteads-chat-connector-v0.2.0-macos-x86_64.tar.gz"
      sha256 "a89411c4831333832d55afc35c29bacde429a378d8ac8596150f4b5821ae68e5"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.34 or newer." unless actual && Version.new(actual) >= Version.new("2.34")
      bin.install "soulsteads-chat-web-fixture", "soulsteads-chat-approval-fixture"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.34 or newer." unless actual && Version.new(actual) >= Version.new("2.34")
      bin.install "soulsteads-chat-web-fixture", "soulsteads-chat-approval-fixture"
    elsif platform == "macos-arm64"
      bin.install "soulsteads-chat-web-fixture", "soulsteads-chat-approval-fixture"
    elsif platform == "macos-x86_64"
      bin.install "soulsteads-chat-web-fixture", "soulsteads-chat-approval-fixture"
    else
      odie "No prebuilt package for #{platform}."
    end
    pkgshare.install "LICENSE", "NOTICE", "THIRD-PARTY-NOTICES", "THIRD-PARTY-NOTICES.sha256"
  end

  test do
    system bin/"soulsteads-chat-web-fixture", "--help"
    system bin/"soulsteads-chat-approval-fixture", "--help"
    assert_path_exists pkgshare/"LICENSE"
    assert_path_exists pkgshare/"NOTICE"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES"
    assert_path_exists pkgshare/"THIRD-PARTY-NOTICES.sha256"
  end
end
