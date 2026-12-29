class SoulsteadsChatConnector < Formula
  desc "Soulsteads Chat Connector browser and approval fixtures"
  homepage "https://github.com/soulsteads/soulsteads-chat-connector"
  version "0.3.0"

  on_linux do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-chat-connector/releases/download/v0.3.0/soulsteads-chat-connector-v0.3.0-linux-x86_64.tar.gz"
      sha256 "97eb045d262ab98169ffcb42583073aa020454414553857a571ea8715378787d"
    end
  end
  on_linux do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-chat-connector/releases/download/v0.3.0/soulsteads-chat-connector-v0.3.0-linux-aarch64.tar.gz"
      sha256 "2d57631614cb2d8744b4c39a46d7032c9d284fec34b5bdf6b80bf00fcc55239d"
    end
  end
  on_macos do
    on_arm do
      url "https://github.com/soulsteads/soulsteads-chat-connector/releases/download/v0.3.0/soulsteads-chat-connector-v0.3.0-macos-arm64.tar.gz"
      sha256 "8292488d4c2f110de7b4d794abaad103df1cd814d6a2d018acb0a365892a2957"
    end
  end
  on_macos do
    on_intel do
      url "https://github.com/soulsteads/soulsteads-chat-connector/releases/download/v0.3.0/soulsteads-chat-connector-v0.3.0-macos-x86_64.tar.gz"
      sha256 "fa6019b16653f7cf58f022a46c9f6e946596e2a5cb0df870beddfd0d15b84745"
    end
  end

  def install
    kernel = OS.linux? ? "linux" : "macos"
    cpu = Hardware::CPU.arm? ? (OS.linux? ? "aarch64" : "arm64") : "x86_64"
    platform = "#{kernel}-#{cpu}"
    if platform == "linux-x86_64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
      bin.install "soulsteads-chat-web-fixture", "soulsteads-chat-approval-fixture"
    elsif platform == "linux-aarch64"
      actual = Utils.safe_popen_read("/usr/bin/getconf", "GNU_LIBC_VERSION")[/\Aglibc (\d+\.\d+)\s*\z/, 1]
      odie "Requires system glibc 2.39 or newer." unless actual && Version.new(actual) >= Version.new("2.39")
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
